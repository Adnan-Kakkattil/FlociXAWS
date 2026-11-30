import { useMemo, useState } from 'react';
import {
  Box, Button, ButtonDropdown, Flashbar, Header, HelpPanel, Link as CsLink,
  Modal, SpaceBetween, Table,
} from '@cloudscape-design/components';
import Board, { type BoardProps } from '@cloudscape-design/board-components/board';
import BoardItem from '@cloudscape-design/board-components/board-item';
import { useNavigate } from 'react-router-dom';
import { ConsoleLayout } from '../components/ConsoleLayout';
import { renderWidgetBody } from '../components/widgetBodies';
import { DEFAULT_LAYOUT, WIDGETS, WIDGET_BY_ID, type LayoutItem, type WidgetId } from '../data/widgets';
import { usePrefs } from '../state/prefs';
import { useStored } from '../state/storage';

const boardStrings: BoardProps.I18nStrings<{ id: WidgetId }> = {
  liveAnnouncementDndStarted: (op) => (op === 'resize' ? 'Resizing' : 'Dragging'),
  liveAnnouncementDndItemReordered: (op) =>
    `Item moved to column ${op.placement.x + 1}, row ${op.placement.y + 1}.`,
  liveAnnouncementDndItemResized: (op) =>
    `Item resized to ${op.placement.width} columns wide and ${op.placement.height} rows tall.`,
  liveAnnouncementDndItemInserted: (op) =>
    `Item inserted at column ${op.placement.x + 1}, row ${op.placement.y + 1}.`,
  liveAnnouncementDndCommitted: (op) => `${op} committed`,
  liveAnnouncementDndDiscarded: (op) => `${op} canceled`,
  liveAnnouncementItemRemoved: (op) => `Removed widget ${op.item.data.id}.`,
  navigationAriaLabel: 'Widget board',
  navigationAriaDescription: 'Click on non-empty item to move focus over',
  navigationItemAriaLabel: (item) => (item ? WIDGET_BY_ID[item.data.id].title : 'Empty'),
};

const itemStrings = {
  dragHandleAriaLabel: 'Drag handle',
  dragHandleAriaDescription:
    'Use Space or Enter to activate drag, arrow keys to move, Space or Enter to submit, or Escape to discard.',
  resizeHandleAriaLabel: 'Resize handle',
  resizeHandleAriaDescription:
    'Use Space or Enter to activate resize, arrow keys to resize, Space or Enter to submit, or Escape to discard.',
};

function toBoardItems(layout: LayoutItem[]): BoardProps.Item<{ id: WidgetId }>[] {
  return layout
    .filter((l) => WIDGET_BY_ID[l.id])
    .map((l) => {
      const w = WIDGET_BY_ID[l.id];
      return {
        id: l.id,
        rowSpan: l.rowSpan,
        columnSpan: l.columnSpan,
        columnOffset: l.columnOffset,
        definition: {
          minRowSpan: w.minRowSpan,
          minColumnSpan: w.minColumnSpan,
          defaultRowSpan: w.defaultRowSpan,
          defaultColumnSpan: w.defaultColumnSpan,
        },
        data: { id: l.id },
      };
    });
}

function HomeHelp() {
  return (
    <HelpPanel header={<h2>Console Home</h2>}>
      <SpaceBetween size="m">
        <Box>Console Home is a customizable dashboard. Your layout is saved in this browser.</Box>
        <div>
          <Box variant="h3">Add widgets</Box>
          <Box>Choose <b>Add widgets</b> and select the widgets you want. Removed widgets reappear in that list.</Box>
        </div>
        <div>
          <Box variant="h3">Remove widgets</Box>
          <Box>Open the <b>⋮</b> menu on a widget and choose <b>Remove widget</b>.</Box>
        </div>
        <div>
          <Box variant="h3">Rearrange and resize</Box>
          <Box>Drag a widget by its handle, or focus the handle and press Space or Enter, move with arrow keys, then press Space or Enter to commit or Escape to cancel. Resize the same way using the corner handle.</Box>
        </div>
        <div>
          <Box variant="h3">Reset</Box>
          <Box><b>Reset to default layout</b> restores the starting arrangement.</Box>
        </div>
      </SpaceBetween>
    </HelpPanel>
  );
}

export function Home() {
  const { bannerDismissed, dismissBanner } = usePrefs();
  const [layout, setLayout] = useStored<LayoutItem[]>('layout', DEFAULT_LAYOUT);
  const [picker, setPicker] = useState(false);
  const navigate = useNavigate();
  const items = useMemo(() => toBoardItems(layout), [layout]);
  const present = new Set(layout.map((l) => l.id));

  const persist = (next: readonly BoardProps.Item<{ id: WidgetId }>[]) =>
    setLayout(
      next.map((i) => ({
        id: i.data.id,
        columnSpan: i.columnSpan ?? WIDGET_BY_ID[i.data.id].defaultColumnSpan,
        rowSpan: i.rowSpan ?? WIDGET_BY_ID[i.data.id].defaultRowSpan,
        columnOffset: i.columnOffset,
      })),
    );

  const remove = (id: WidgetId) => setLayout((l) => l.filter((x) => x.id !== id));
  const add = (id: WidgetId) => {
    const w = WIDGET_BY_ID[id];
    setLayout((l) => [...l, { id, columnSpan: w.defaultColumnSpan, rowSpan: w.defaultRowSpan }]);
  };

  const notifications = bannerDismissed ? null : (
    <Flashbar
      items={[{
        type: 'info',
        dismissible: true,
        onDismiss: dismissBanner,
        id: 'agent-toolkit',
        content: (
          <>
            <b>Introducing Agent Toolkit for AWS.</b> Give your coding agents secure access to AWS.{' '}
            <CsLink external href="https://aws.amazon.com/">Learn more</CsLink>
          </>
        ),
      }]}
    />
  );

  return (
    <ConsoleLayout
      navItems={[
        { type: 'link', text: 'Console Home', href: '/console/home' },
        { type: 'link', text: 'All services', href: '/console/services' },
      ]}
      crumbs={[{ text: 'Console Home', href: '/console/home' }]}
      tools={<HomeHelp />}
      notifications={notifications}
      contentType="dashboard"
    >
      {(openTools) => (
        <SpaceBetween size="l">
          <Header
            variant="h1"
            info={<CsLink variant="info" onFollow={openTools}>Info</CsLink>}
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button onClick={() => setLayout(DEFAULT_LAYOUT)}>Reset to default layout</Button>
                <Button variant="primary" iconName="add-plus" onClick={() => setPicker(true)}>Add widgets</Button>
              </SpaceBetween>
            }
          >
            Console Home
          </Header>

          <Board
            items={items}
            i18nStrings={boardStrings}
            empty={
              <Box textAlign="center" padding="xxl" color="inherit">
                <b>No widgets</b>
                <Box variant="p" color="inherit">Add widgets to build your home page.</Box>
                <Button onClick={() => setPicker(true)}>Add widgets</Button>
              </Box>
            }
            onItemsChange={({ detail }) => persist(detail.items)}
            renderItem={(item, actions) => {
              const def = WIDGET_BY_ID[item.data.id];
              return (
                <BoardItem
                  i18nStrings={{ ...itemStrings, ...{} }}
                  header={
                    <Header
                      variant="h2"
                      actions={
                        item.data.id === 'recently-visited' ? (
                          <SpaceBetween direction="horizontal" size="xs" alignItems="center">
                            <CsLink variant="info" onFollow={openTools}>Info</CsLink>
                            <Button variant="inline-link" onClick={() => navigate('/console/services')}>All services</Button>
                          </SpaceBetween>
                        ) : undefined
                      }
                    >
                      {def.title}
                    </Header>
                  }
                  settings={
                    <ButtonDropdown
                      variant="icon"
                      ariaLabel={`${def.title} widget actions`}
                      items={[{ id: 'remove', text: 'Remove widget' }]}
                      onItemClick={() => {
                        actions.removeItem();
                        remove(item.data.id);
                      }}
                    />
                  }
                >
                  {renderWidgetBody(item.data.id)}
                </BoardItem>
              );
            }}
          />

          <Modal
            visible={picker}
            onDismiss={() => setPicker(false)}
            header="Add widgets"
            footer={<Box float="right"><Button variant="primary" onClick={() => setPicker(false)}>Done</Button></Box>}
          >
            <Table
              variant="embedded"
              items={WIDGETS}
              trackBy="id"
              columnDefinitions={[
                { id: 'title', header: 'Widget', cell: (w) => <b>{w.title}</b> },
                { id: 'desc', header: 'Description', cell: (w) => w.description },
                {
                  id: 'action', header: 'Status',
                  cell: (w) => present.has(w.id)
                    ? <Button onClick={() => remove(w.id)} ariaLabel={`Remove ${w.title}`}>Remove (added)</Button>
                    : <Button variant="primary" onClick={() => add(w.id)} ariaLabel={`Add ${w.title}`}>Add</Button>,
                },
              ]}
            />
          </Modal>
        </SpaceBetween>
      )}
    </ConsoleLayout>
  );
}
