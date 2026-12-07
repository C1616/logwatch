import IngestController from './IngestController';
import CodeScanIngestController from './CodeScanIngestController';
import FirewallCheckController from './FirewallCheckController';
import GithubWebhookController from './GithubWebhookController';
import GitlabWebhookController from './GitlabWebhookController';
import LipilaWebhookController from './LipilaWebhookController';
const Api = {
    IngestController: Object.assign(IngestController, IngestController),
    CodeScanIngestController: Object.assign(CodeScanIngestController, CodeScanIngestController),
    FirewallCheckController: Object.assign(FirewallCheckController, FirewallCheckController),
    GithubWebhookController: Object.assign(GithubWebhookController, GithubWebhookController),
    GitlabWebhookController: Object.assign(GitlabWebhookController, GitlabWebhookController),
    LipilaWebhookController: Object.assign(LipilaWebhookController, LipilaWebhookController),
};

export default Api;
