import GitlabConnectionController from './GitlabConnectionController';
import RecordController from './RecordController';
import IssueController from './IssueController';
import CodeScanController from './CodeScanController';
import PentestController from './PentestController';
import InfrastructureController from './InfrastructureController';
import AttackSurfaceController from './AttackSurfaceController';
import ChatController from './ChatController';
import RepositoryController from './RepositoryController';
import PrReviewController from './PrReviewController';
import FirewallController from './FirewallController';
import IntegrationController from './IntegrationController';
import AlertRuleController from './AlertRuleController';
import ThresholdController from './ThresholdController';
import ProjectController from './ProjectController';
const Projects = {
    GitlabConnectionController: Object.assign(GitlabConnectionController, GitlabConnectionController),
    RecordController: Object.assign(RecordController, RecordController),
    IssueController: Object.assign(IssueController, IssueController),
    CodeScanController: Object.assign(CodeScanController, CodeScanController),
    PentestController: Object.assign(PentestController, PentestController),
    InfrastructureController: Object.assign(InfrastructureController, InfrastructureController),
    AttackSurfaceController: Object.assign(AttackSurfaceController, AttackSurfaceController),
    ChatController: Object.assign(ChatController, ChatController),
    RepositoryController: Object.assign(RepositoryController, RepositoryController),
    PrReviewController: Object.assign(PrReviewController, PrReviewController),
    FirewallController: Object.assign(FirewallController, FirewallController),
    IntegrationController: Object.assign(IntegrationController, IntegrationController),
    AlertRuleController: Object.assign(AlertRuleController, AlertRuleController),
    ThresholdController: Object.assign(ThresholdController, ThresholdController),
    ProjectController: Object.assign(ProjectController, ProjectController),
};

export default Projects;
