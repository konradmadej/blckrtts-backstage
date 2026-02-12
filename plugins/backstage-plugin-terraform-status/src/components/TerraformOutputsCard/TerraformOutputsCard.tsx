import {
  Table,
  TableBody,
  TableCell,
  TableRow,
  Link,
} from '@material-ui/core';
import { InfoCard } from '@backstage/core-components';
import { useEntity } from '@backstage/plugin-catalog-react';

interface OutputRow {
  label: string;
  annotation: string;
  isLink?: boolean;
}

const OUTPUT_ROWS: OutputRow[] = [
  {
    label: 'App Service Hostname',
    annotation: 'azure.com/app-service-hostname',
    isLink: true,
  },
  { label: 'App Service Name', annotation: 'azure.com/app-service-name' },
  { label: 'Resource Group', annotation: 'azure.com/resource-group' },
  {
    label: 'Key Vault URI',
    annotation: 'azure.com/key-vault-uri',
    isLink: true,
  },
  { label: 'Last Applied', annotation: 'terraform.io/last-applied' },
];

export const TerraformOutputsCard = () => {
  const { entity } = useEntity();
  const annotations = entity.metadata.annotations ?? {};

  const rows = OUTPUT_ROWS.filter(row => annotations[row.annotation]);

  if (rows.length === 0) {
    return null;
  }

  return (
    <InfoCard title="Terraform Outputs">
      <Table size="small">
        <TableBody>
          {rows.map(row => {
            const value = annotations[row.annotation]!;
            return (
              <TableRow key={row.annotation}>
                <TableCell>
                  <strong>{row.label}</strong>
                </TableCell>
                <TableCell>
                  {row.isLink ? (
                    <Link
                      href={
                        value.startsWith('http') ? value : `https://${value}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {value}
                    </Link>
                  ) : (
                    value
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </InfoCard>
  );
};
