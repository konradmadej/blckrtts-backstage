import {
  Stepper,
  Step,
  StepLabel,
  Typography,
  Link,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import ErrorIcon from '@material-ui/icons/Error';
import { InfoCard } from '@backstage/core-components';
import { useEntity } from '@backstage/plugin-catalog-react';
import { isTerraformFailed } from '../../conditions';

const STEPS = [
  'PR Created',
  'Validating',
  'Merging',
  'Applying Terraform',
  'Provisioned',
];

const useStyles = makeStyles(theme => ({
  stepper: {
    padding: theme.spacing(2, 0),
  },
  errorIcon: {
    color: theme.palette.error.main,
  },
  link: {
    marginTop: theme.spacing(1),
  },
}));

function getActiveStep(failed: boolean): number {
  // If failed, we're stuck at the "Applying Terraform" step (index 3)
  // If pending, we assume apply is in progress (index 3)
  return failed ? 3 : 3;
}

export const ProvisioningStatusCard = () => {
  const { entity } = useEntity();
  const classes = useStyles();
  const failed = isTerraformFailed(entity);
  const activeStep = getActiveStep(failed);

  const runId =
    entity.metadata.annotations?.['terraform.io/failed-run-id'] ??
    entity.metadata.annotations?.['terraform.io/apply-run-id'];
  const projectSlug =
    entity.metadata.annotations?.['github.com/project-slug'];

  const workflowUrl =
    runId && projectSlug
      ? `https://github.com/${projectSlug}/actions/runs/${runId}`
      : undefined;

  return (
    <InfoCard title="Provisioning Status">
      <Stepper
        activeStep={activeStep}
        orientation="vertical"
        className={classes.stepper}
      >
        {STEPS.map((label, index) => {
          const isError = failed && index === 3;
          return (
            <Step key={label} completed={index < activeStep && !isError}>
              <StepLabel
                error={isError}
                StepIconComponent={
                  isError
                    ? () => <ErrorIcon className={classes.errorIcon} />
                    : undefined
                }
              >
                <Typography variant="body2">
                  {label}
                  {isError && ' — Failed'}
                </Typography>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
      {workflowUrl && (
        <Link
          href={workflowUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={classes.link}
        >
          View GitHub Actions run
        </Link>
      )}
    </InfoCard>
  );
};
