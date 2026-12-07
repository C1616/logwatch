import Api from './Api';
import OnboardingController from './OnboardingController';
import Projects from './Projects';
import Settings from './Settings';
import BillingController from './BillingController';
import InstanceAdminController from './InstanceAdminController';
import Teams from './Teams';
const Controllers = {
    Api: Object.assign(Api, Api),
    OnboardingController: Object.assign(OnboardingController, OnboardingController),
    Projects: Object.assign(Projects, Projects),
    Settings: Object.assign(Settings, Settings),
    BillingController: Object.assign(BillingController, BillingController),
    InstanceAdminController: Object.assign(InstanceAdminController, InstanceAdminController),
    Teams: Object.assign(Teams, Teams),
};

export default Controllers;
