import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, FormField, Header, Input, Modal, Select, SpaceBetween, Table, Textarea, Toggle,
} from '@cloudscape-design/components';
import { api, ApiError } from '../lib/api';

export interface CatalogField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'password' | 'checkbox' | 'select';
  required?: boolean;
  default?: string | number | boolean;
  options?: string[];
}

export interface CatalogEntry {
  label: string;
  resourceName: string;
  columns: { id: string; header: string }[];
  create: null | {
    op: string;
    path: string;
    fields: CatalogField[];
  };
  list: { op: string; path: string };
}

interface Props {
  serviceKey: string;
  region: string;
  title?: string;
  description?: string;
}

export function DynamicServicePage({ serviceKey, region, title, description }: Props) {
  const [catalog, setCatalog] = useState<CatalogEntry | null>(null);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string | boolean | number>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    void api<{ catalog: Record<string, CatalogEntry> }>('/api/capabilities')
      .then((c) => setCatalog(c.catalog[serviceKey] ?? null))
      .catch((e) => setError(e instanceof ApiError ? e : new ApiError(String(e), 'BACKEND')));
  }, [serviceKey]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api<{ items: Record<string, unknown>[] }>(
        `/api/services/${encodeURIComponent(serviceKey)}/list?region=${encodeURIComponent(region)}`,
      );
      setItems(data.items ?? []);
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(String(e), 'BACKEND'));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [serviceKey, region]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!catalog?.create) return;
    const next: Record<string, string | boolean | number> = {};
    for (const f of catalog.create.fields) {
      if (f.default !== undefined) next[f.name] = f.default;
      else if (f.type === 'checkbox') next[f.name] = false;
      else next[f.name] = '';
    }
    setForm(next);
  }, [catalog, createOpen]);

  const columns = useMemo(() => {
    if (catalog?.columns?.length) {
      return catalog.columns.map((c) => ({
        id: c.id,
        header: c.header,
        cell: (row: Record<string, unknown>) => String(row[c.id] ?? '—'),
      }));
    }
    const keys = Object.keys(items[0] ?? { id: '' });
    return keys.slice(0, 4).map((k) => ({
      id: k,
      header: k,
      cell: (row: Record<string, unknown>) => String(row[k] ?? '—'),
    }));
  }, [catalog, items]);

  const submit = async () => {
    if (!catalog?.create) return;
    setFormError(null);
    for (const f of catalog.create.fields) {
      if (f.required && (form[f.name] === '' || form[f.name] === undefined || form[f.name] === null)) {
        setFormError(`${f.label} is required.`);
        return;
      }
    }
    setCreating(true);
    try {
      const result = await api<{ item: Record<string, unknown> }>(catalog.create.path, {
        method: 'POST',
        body: JSON.stringify({ ...form, region }),
      });
      const id = String(
        result.item?.Name
        ?? result.item?.name
        ?? result.item?.FunctionName
        ?? result.item?.QueueUrl
        ?? result.item?.TopicArn
        ?? result.item?.TableName
        ?? result.item?.KeyId
        ?? result.item?.InstanceId
        ?? result.item?.DBInstanceIdentifier
        ?? JSON.stringify(result.item),
      );
      setCreatedId(id);
      setCreateOpen(false);
      await load();
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : String(e));
    } finally {
      setCreating(false);
    }
  };

  if (!catalog && !error) {
    return <Box>Loading service catalog…</Box>;
  }

  if (!catalog) {
    return (
      <Alert type="info" header={`${title ?? serviceKey} is discoverable`}>
        This module is listed in the console. A live Floci list/create adapter is not registered for
        key <code>{serviceKey}</code> yet.
      </Alert>
    );
  }

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        description={description ?? `${catalog.label} resources in Floci (${region})`}
        counter={`(${items.length})`}
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button iconName="refresh" onClick={() => void load()} ariaLabel="Refresh" />
            {catalog.create && (
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                Create
              </Button>
            )}
          </SpaceBetween>
        }
      >
        {title ?? catalog.label}
      </Header>

      {createdId && (
        <Alert type="success" dismissible onDismiss={() => setCreatedId(null)} header="Created">
          Resource created: <code>{createdId}</code>
        </Alert>
      )}

      {error && (
        <Alert
          type="error"
          header={error.code === 'UNREACHABLE' || error.code === 'UNCONFIGURED' ? 'Cannot reach Floci' : 'Request failed'}
        >
          {error.message}
        </Alert>
      )}

      <Table
        loading={loading}
        loadingText={`Loading ${catalog.resourceName}`}
        items={items}
        trackBy={(row) => String(row.Name ?? row.name ?? row.Arn ?? row.KeyId ?? row.QueueUrl ?? row.TableName ?? JSON.stringify(row))}
        columnDefinitions={columns}
        empty={
          !loading && !error ? (
            <Box textAlign="center" color="inherit">
              <b>No {catalog.resourceName}</b>
              <Box variant="p" color="inherit">Create one to see it listed from Floci.</Box>
              {catalog.create && <Button onClick={() => setCreateOpen(true)}>Create</Button>}
            </Box>
          ) : null
        }
      />

      {catalog.create && (
        <Modal
          visible={createOpen}
          onDismiss={() => setCreateOpen(false)}
          header={`Create ${catalog.label} resource`}
          footer={
            <Box float="right">
              <SpaceBetween direction="horizontal" size="xs">
                <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button variant="primary" loading={creating} onClick={() => void submit()}>Create</Button>
              </SpaceBetween>
            </Box>
          }
        >
          <SpaceBetween size="m">
            {catalog.create.fields.map((f) => (
              <FormField key={f.name} label={f.label} errorText={formError && f.required ? undefined : undefined}>
                {f.type === 'textarea' ? (
                  <Textarea
                    value={String(form[f.name] ?? '')}
                    onChange={({ detail }) => setForm((s) => ({ ...s, [f.name]: detail.value }))}
                  />
                ) : f.type === 'checkbox' ? (
                  <Toggle
                    checked={Boolean(form[f.name])}
                    onChange={({ detail }) => setForm((s) => ({ ...s, [f.name]: detail.checked }))}
                  >
                    {f.label}
                  </Toggle>
                ) : f.type === 'select' ? (
                  <Select
                    selectedOption={
                      form[f.name]
                        ? { label: String(form[f.name]), value: String(form[f.name]) }
                        : null
                    }
                    onChange={({ detail }) => setForm((s) => ({ ...s, [f.name]: detail.selectedOption?.value ?? '' }))}
                    options={(f.options ?? []).map((o) => ({ label: o, value: o }))}
                  />
                ) : (
                  <Input
                    type={f.type === 'password' ? 'password' : f.type === 'number' ? 'number' : 'text'}
                    value={String(form[f.name] ?? '')}
                    onChange={({ detail }) =>
                      setForm((s) => ({
                        ...s,
                        [f.name]: f.type === 'number' ? Number(detail.value) : detail.value,
                      }))
                    }
                  />
                )}
              </FormField>
            ))}
            {formError && <Alert type="error">{formError}</Alert>}
            <Alert type="info">Writes go to your local Floci endpoint only.</Alert>
          </SpaceBetween>
        </Modal>
      )}
    </SpaceBetween>
  );
}
