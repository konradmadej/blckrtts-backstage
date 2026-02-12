import { Alert } from '@material-ui/lab';
import { makeStyles } from '@material-ui/core/styles';
import { useEntity } from '@backstage/plugin-catalog-react';
import { isTerraformFailed } from '../../conditions';

const useStyles = makeStyles(theme => ({
  banner: {
    marginBottom: theme.spacing(2),
  },
}));

export const ProvisioningBanner = () => {
  const { entity } = useEntity();
  const classes = useStyles();
  const failed = isTerraformFailed(entity);

  const runId =
    entity.metadata.annotations?.['terraform.io/failed-run-id'] ??
    entity.metadata.annotations?.['terraform.io/apply-run-id'];
  const projectSlug =
    entity.metadata.annotations?.['github.com/project-slug'];

  const workflowUrl =
    runId && projectSlug
      ? `https://github.com/${projectSlug}/actions/runs/${runId}`
      : undefined;

  if (failed) {
    return (
      <Alert severity="error" className={classes.banner}>
        Infrastructure provisioning failed.
        {workflowUrl && (
          <>
            {' '}
            <a href={workflowUrl} target="_blank" rel="noopener noreferrer">
              View workflow run
            </a>{' '}
            for details.
          </>
        )}
      </Alert>
    );
  }

  return (
    <Alert severity="info" className={classes.banner}>
      Infrastructure is being provisioned. This page will update automatically
      when complete.
      {workflowUrl && (
        <>
          {' '}
          <a href={workflowUrl} target="_blank" rel="noopener noreferrer">
            View workflow run
          </a>
        </>
      )}
    </Alert>
  );
};
