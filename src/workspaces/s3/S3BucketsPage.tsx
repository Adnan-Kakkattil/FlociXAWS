import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, ButtonDropdown, FormField, Header, Input, Modal, SpaceBetween,
  Table, TextFilter,
} from '@cloudscape-design/components';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../../lib/api';
import { withRegion } from '../../lib/regionNav';

interface Bucket {
  Name: string;
  CreationDate?: string;
}

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; error: ApiError }
  | { kind: 'ready'; buckets: Bucket[] };

export function S3BucketsPage({ region }: { region: string }) {
  const { bucketName } = useParams();
  if (bucketName) return <S3ObjectsPage region={region} bucketName={decodeURIComponent(bucketName)} />;
  return <BucketList region={region} />;
}

function BucketList({ region }: { region: string }) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<Bucket[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setState({ kind: 'loading' });
    try {
      const data = await api<{ buckets: Bucket[] }>(`/api/s3/buckets?region=${encodeURIComponent(region)}`);
      setState({ kind: 'ready', buckets: data.buckets });
    } catch (e) {
      const err = e instanceof ApiError
        ? e
        : new ApiError(
            /AggregateError|ECONNREFUSED/i.test(String(e))
              ? 'Cannot reach Floci. Run npm run floci:up, then retry.'
              : String(e),
            /AggregateError|ECONNREFUSED/i.test(String(e)) ? 'UNREACHABLE' : 'BACKEND',
          );
      if (err.message === 'AggregateError' || /AggregateError/i.test(err.message)) {
        err.message = 'Cannot reach Floci. Run npm run floci:up, then retry.';
        err.code = 'UNREACHABLE';
      }
      setState({ kind: 'error', error: err });
    }
  }, [region]);

  useEffect(() => {
    void load();
  }, [load]);

  const buckets = state.kind === 'ready'
    ? state.buckets.filter((b) => b.Name.toLowerCase().includes(filter.trim().toLowerCase()))
    : [];

  const create = async () => {
    setFormError(null);
    if (!name.trim()) {
      setFormError('Bucket name is required.');
      return;
    }
    setCreating(true);
    try {
      await api('/api/s3/buckets', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), region }),
      });
      setCreateOpen(false);
      setName('');
      await load();
      navigate(withRegion(`/console/s3/buckets/${encodeURIComponent(name.trim())}`, region));
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : String(e));
    } finally {
      setCreating(false);
    }
  };

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        counter={state.kind === 'ready' ? `(${state.buckets.length})` : undefined}
        description="General purpose buckets"
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button iconName="refresh" onClick={() => void load()} ariaLabel="Refresh" />
            <Button variant="primary" onClick={() => setCreateOpen(true)}>Create bucket</Button>
          </SpaceBetween>
        }
      >
        Buckets
      </Header>

      {state.kind === 'error' && (
        <Alert
          type="error"
          header={state.error.code === 'UNREACHABLE' || state.error.code === 'UNCONFIGURED'
            ? 'Cannot reach Floci'
            : 'Could not list buckets'}
          action={
            <Button onClick={() => void load()}>Retry</Button>
          }
        >
          {state.error.message}
          {(state.error.code === 'UNREACHABLE' || state.error.code === 'UNCONFIGURED') && (
            <Box variant="p" margin={{ top: 's' }}>
              Start Floci with <code>npm run floci:up</code>, keep the adapter running with{' '}
              <code>FLOCI_ENDPOINT_URL=http://localhost:4566</code>, then retry. Requests never go to public AWS.
            </Box>
          )}
        </Alert>
      )}

      <Table
        loading={state.kind === 'loading'}
        loadingText="Loading buckets"
        items={buckets}
        trackBy="Name"
        selectionType="multi"
        selectedItems={selected}
        onSelectionChange={({ detail }) => setSelected(detail.selectedItems)}
        filter={
          <TextFilter
            filteringText={filter}
            filteringPlaceholder="Find buckets by name"
            filteringAriaLabel="Filter buckets"
            countText={`${buckets.length} matches`}
            onChange={({ detail }) => setFilter(detail.filteringText)}
          />
        }
        header={
          <Header
            counter={selected.length ? `(${selected.length}/${buckets.length})` : `(${buckets.length})`}
            actions={
              <ButtonDropdown
                items={[{ id: 'empty', text: 'Empty', disabled: true }, { id: 'delete', text: 'Delete', disabled: !selected.length }]}
                disabled={!selected.length}
              >
                Actions
              </ButtonDropdown>
            }
          >
            Buckets
          </Header>
        }
        columnDefinitions={[
          {
            id: 'name',
            header: 'Name',
            cell: (b) => (
              <Link to={withRegion(`/console/s3/buckets/${encodeURIComponent(b.Name)}`, region)}>
                {b.Name}
              </Link>
            ),
            sortingField: 'Name',
          },
          {
            id: 'region',
            header: 'AWS Region',
            cell: () => region,
          },
          {
            id: 'created',
            header: 'Creation date',
            cell: (b) => (b.CreationDate ? new Date(b.CreationDate).toLocaleString() : '—'),
          },
        ]}
        empty={
          state.kind === 'ready' ? (
            filter ? (
              <Box textAlign="center" color="inherit"><b>No buckets match</b></Box>
            ) : (
              <Box textAlign="center" color="inherit">
                <b>No buckets</b>
                <Box variant="p" color="inherit">Amazon S3 buckets are containers for stored objects.</Box>
                <Button onClick={() => setCreateOpen(true)}>Create bucket</Button>
              </Box>
            )
          ) : null
        }
      />

      <Modal
        visible={createOpen}
        onDismiss={() => setCreateOpen(false)}
        header="Create bucket"
        footer={
          <Box float="right">
            <SpaceBetween direction="horizontal" size="xs">
              <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button variant="primary" loading={creating} onClick={() => void create()}>Create bucket</Button>
            </SpaceBetween>
          </Box>
        }
      >
        <SpaceBetween size="m">
          <FormField
            label="Bucket name"
            description="Bucket names must be unique within Floci and follow S3 naming rules."
            errorText={formError}
          >
            <Input value={name} onChange={({ detail }) => setName(detail.value)} placeholder="my-bucket-name" />
          </FormField>
          <FormField label="AWS Region">
            <Input value={region} disabled />
          </FormField>
          <Alert type="info">Objects stored here stay on your local Floci endpoint. They never go to public AWS.</Alert>
        </SpaceBetween>
      </Modal>
    </SpaceBetween>
  );
}

interface S3Object {
  Key: string;
  Size?: number;
  LastModified?: string;
  StorageClass?: string;
}

function S3ObjectsPage({ region, bucketName }: { region: string; bucketName: string }) {
  const [prefix, setPrefix] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [objects, setObjects] = useState<S3Object[]>([]);
  const [prefixes, setPrefixes] = useState<string[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [key, setKey] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ region, prefix });
      const data = await api<{ objects: S3Object[]; commonPrefixes: string[] }>(
        `/api/s3/buckets/${encodeURIComponent(bucketName)}/objects?${q}`,
      );
      setObjects(data.objects);
      setPrefixes(data.commonPrefixes);
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(String(e), 'BACKEND'));
    } finally {
      setLoading(false);
    }
  }, [bucketName, region, prefix]);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async () => {
    setUploadError(null);
    if (!file) {
      setUploadError('Choose a file to upload.');
      return;
    }
    const objectKey = (key.trim() || file.name);
    setUploading(true);
    try {
      const buf = await file.arrayBuffer();
      const bytes = Array.from(new Uint8Array(buf));
      await api(`/api/s3/buckets/${encodeURIComponent(bucketName)}/objects`, {
        method: 'POST',
        body: JSON.stringify({
          region,
          key: prefix ? `${prefix}${objectKey}` : objectKey,
          contentType: file.type || 'application/octet-stream',
          body: bytes,
        }),
      });
      setUploadOpen(false);
      setFile(null);
      setKey('');
      await load();
    } catch (e) {
      setUploadError(e instanceof ApiError ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  };

  const crumbs = prefix
    ? prefix.split('/').filter(Boolean).map((_, i, parts) => {
        const p = parts.slice(0, i + 1).join('/') + '/';
        return { label: parts[i], prefix: p };
      })
    : [];

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        description={bucketName}
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button onClick={() => navigate(withRegion('/console/s3/buckets', region))}>Buckets</Button>
            <Button iconName="refresh" onClick={() => void load()} ariaLabel="Refresh" />
            <Button variant="primary" onClick={() => setUploadOpen(true)}>Upload</Button>
          </SpaceBetween>
        }
      >
        Objects
      </Header>

      <SpaceBetween direction="horizontal" size="xs">
        <Button variant="inline-link" onClick={() => setPrefix('')}>{bucketName}</Button>
        {crumbs.map((c) => (
          <Button key={c.prefix} variant="inline-link" onClick={() => setPrefix(c.prefix)}>{c.label}</Button>
        ))}
      </SpaceBetween>

      {error && <Alert type="error" header="Could not list objects">{error.message}</Alert>}

      <Table
        loading={loading}
        loadingText="Loading objects"
        items={[
          ...prefixes.map((p) => ({ Key: p, __folder: true as const })),
          ...objects.map((o) => ({ ...o, __folder: false as const })),
        ]}
        trackBy="Key"
        columnDefinitions={[
          {
            id: 'key',
            header: 'Name',
            cell: (row) => row.__folder ? (
              <Button variant="inline-link" onClick={() => setPrefix(row.Key)}>{row.Key.slice(prefix.length).replace(/\/$/, '')}/</Button>
            ) : (
              <Link to={withRegion(`/console/s3/buckets/${encodeURIComponent(bucketName)}/object/${encodeURIComponent(row.Key)}`, region)}>
                {row.Key.slice(prefix.length)}
              </Link>
            ),
          },
          {
            id: 'type',
            header: 'Type',
            cell: (row) => (row.__folder ? 'Folder' : 'Object'),
          },
          {
            id: 'size',
            header: 'Size',
            cell: (row) => (row.__folder ? '—' : formatBytes(('Size' in row ? row.Size : 0) ?? 0)),
          },
          {
            id: 'modified',
            header: 'Last modified',
            cell: (row) => {
              const modified = 'LastModified' in row ? row.LastModified : undefined;
              return modified ? new Date(modified).toLocaleString() : '—';
            },
          },
        ]}
        empty={
          !loading && !error ? (
            <Box textAlign="center" color="inherit">
              <b>No objects</b>
              <Box variant="p" color="inherit">This bucket is empty{prefix ? ' under this prefix' : ''}.</Box>
              <Button onClick={() => setUploadOpen(true)}>Upload</Button>
            </Box>
          ) : null
        }
      />

      <Modal
        visible={uploadOpen}
        onDismiss={() => setUploadOpen(false)}
        header="Upload"
        footer={
          <Box float="right">
            <SpaceBetween direction="horizontal" size="xs">
              <Button onClick={() => setUploadOpen(false)}>Cancel</Button>
              <Button variant="primary" loading={uploading} onClick={() => void upload()}>Upload</Button>
            </SpaceBetween>
          </Box>
        }
      >
        <SpaceBetween size="m">
          <FormField label="Destination" description={`${bucketName}/${prefix}`}>
            <Input value={key} onChange={({ detail }) => setKey(detail.value)} placeholder="optional object key (defaults to file name)" />
          </FormField>
          <FormField label="Files and folders" errorText={uploadError}>
            <input
              type="file"
              aria-label="Choose files"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </FormField>
        </SpaceBetween>
      </Modal>
    </SpaceBetween>
  );
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(1)} GB`;
}
