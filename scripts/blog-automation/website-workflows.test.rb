require 'yaml'
require 'open3'
require 'tmpdir'

def workflow(name)
  YAML.safe_load_file(File.join(__dir__, '../../.github/workflows', "#{name}.yml"))
end

def triggers(doc)
  doc.fetch('on') { doc.fetch(true) }
end

def commands(job)
  job.fetch('steps').filter_map { |step| step['run'] }.join("\n")
end

def run_deploy_step(token:, account:, main_sha:)
  job = workflow('deploy-website').fetch('jobs').fetch('deploy')
  script = job.fetch('steps').find { |step| step.fetch('env', {}).key?('CLOUDFLARE_API_TOKEN') }.fetch('run')
  Dir.mktmpdir('4teen-deploy-test-') do |fixture|
    File.write(File.join(fixture, 'git'), "#!/bin/sh\nprintf '%s\\trefs/heads/main\\n' \"$FAKE_MAIN_SHA\"\n")
    File.write(File.join(fixture, 'pnpm'), "#!/bin/sh\nprintf '%s\\n' \"$*\"\n")
    File.chmod(0o700, File.join(fixture, 'git'), File.join(fixture, 'pnpm'))
    Open3.capture3(
      {
        'PATH' => "#{fixture}:/usr/bin:/bin",
        'GITHUB_SHA' => 'reviewed-main',
        'FAKE_MAIN_SHA' => main_sha,
        'CLOUDFLARE_API_TOKEN' => token,
        'CLOUDFLARE_ACCOUNT_ID' => account,
      },
      '/bin/bash', '-c', script, unsetenv_others: true
    )
  end
end

checks = {
  'website PR CI builds without deploy permissions or service credentials' => -> {
    doc = workflow('website-pr-checks')
    job = doc.fetch('jobs').fetch('verify')
    triggers(doc).keys == ['pull_request'] && doc.fetch('permissions') == { 'contents' => 'read' } &&
      !job.key?('environment') && !job.key?('permissions') && !job.to_s.match?(/secrets\.|cf:deploy|cloudflare deploy/) &&
      commands(job).include?('pnpm run cf:build') && commands(job).include?('website-workflows.test.rb')
  },
  'daily jobs cannot be started by a push or event payload, nor write repository contents' => -> {
    doc = workflow('daily-blog-publish')
    triggers(doc).keys.sort == %w[schedule workflow_dispatch] &&
      doc.fetch('permissions') == { 'contents' => 'read' } &&
      doc.fetch('jobs').values.all? { |job| !job.key?('permissions') }
  },
  'manual smoke owns no environment, service secrets, or artifact uploads' => -> {
    job = workflow('daily-blog-publish').fetch('jobs').fetch('smoke')
    !job.key?('environment') && !job.to_s.match?(/secrets\.|upload-artifact|cf:deploy/) &&
      commands(job).include?('--dry-run')
  },
  'drafts are protected and opt-in, with no broker, Cloudflare or Git write path' => -> {
    job = workflow('daily-blog-publish').fetch('jobs').fetch('prepare-draft')
    condition = job.fetch('if')
    job.fetch('environment') == 'website-digest' && condition.include?('github.ref_protected') &&
      condition.include?("vars.WEBSITE_DIGEST_ENABLED == 'true'") &&
      condition.include?("github.ref == 'refs/heads/main'") &&
      job.to_s.scan(/secrets\.([A-Z_]+)/).flatten.uniq == ['OPENAI_API_KEY'] &&
      !job.to_s.match?(/client_payload|cf:deploy|git push|ops control plane/) &&
      commands(job).include?('--draft-dir')
  },
  'site deployment triggers on main updates or explicit manual confirmation and uses only its protected token' => -> {
    doc = workflow('deploy-website')
    triggers_config = triggers(doc)
    input = triggers_config.dig('workflow_dispatch', 'inputs', 'confirm_deploy') || {}
    job = doc.fetch('jobs').fetch('deploy')
    condition = job.fetch('if')
    triggers_config.keys.sort == %w[push workflow_dispatch] &&
      triggers_config.dig('push', 'branches') == ['main'] &&
      input.fetch('default') == false && input.fetch('type') == 'boolean' &&
      condition.include?("github.event_name == 'push' || (github.event_name == 'workflow_dispatch' && inputs.confirm_deploy == true)") &&
      condition.include?('github.ref_protected') &&
      condition.include?("github.ref == 'refs/heads/main'") && condition.include?("vars.WEBSITE_DEPLOY_ENABLED == 'true'") &&
      doc.fetch('permissions') == { 'contents' => 'read' } && job.fetch('environment') == 'website-production' &&
      job.to_s.scan(/secrets\.([A-Z_]+)/).flatten.uniq == ['CLOUDFLARE_API_TOKEN'] &&
      !job.to_s.match?(/ops control plane|client_payload/)
  },
  'the deploy shell stops before invoking the CLI if either protected credential is missing' => -> {
    [['', 'fixture-account'], ['fixture-token', '']].all? do |token, account|
      output, _error, status = run_deploy_step(token: token, account: account, main_sha: 'reviewed-main')
      !status.success? && output.empty?
    end
  },
  'the deploy shell refuses a superseded SHA and only reaches the fake CLI for current main' => -> {
    stale_output, _, stale_status = run_deploy_step(token: 'fixture-token', account: 'fixture-account', main_sha: 'newer-main')
    fresh_output, _, fresh_status = run_deploy_step(token: 'fixture-token', account: 'fixture-account', main_sha: 'reviewed-main')
    !stale_status.success? && stale_output.include?('main moved after this run started') &&
      !stale_output.include?('opennextjs-cloudflare deploy') &&
      fresh_status.success? && fresh_output.strip == 'exec opennextjs-cloudflare deploy'
  },
  'the watchdog is read-only and never dispatches recovery publishes' => -> {
    doc = workflow('blog-publish-watchdog')
    doc.fetch('permissions') == { 'contents' => 'read' } &&
      doc.fetch('jobs').values.none? { |job| commands(job).match?(/\/dispatches|gh workflow run/) }
  },
  'localization keeps review and validation but has no direct production deployment' => -> {
    doc = workflow('localize-one-page')
    doc.fetch('jobs').values.none? { |job| commands(job).match?(/cf:deploy|CLOUDFLARE_API_TOKEN/) }
  },
  'the active ops runner cannot deploy task branches or start on push' => -> {
    doc = workflow('ops-remote-runner')
    job = doc.fetch('jobs').fetch('run')
    script = File.read(File.join(__dir__, '../../.github/scripts/ops-remote-runner.mjs'))
    !triggers(doc).key?('push') && job.fetch('if').include?("github.ref == 'refs/heads/main'") &&
      !job.to_s.include?('client_payload.opsBaseUrl') && !script.match?(/cf:deploy|CLOUDFLARE_API_TOKEN/)
  },
}

failures = checks.filter_map do |description, check|
  begin
    if check.call
      puts "PASS: #{description}"
      nil
    else
      "FAIL: #{description}"
    end
  rescue KeyError => error
    "FAIL: #{description} (#{error.message.lines.first.strip})"
  end
end
abort failures.join("\n") unless failures.empty?
