import type { Meta } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import '../../src/styles.css';
import { ServerSideSingle as ServerSideSingleScenario, ServerSideMultiple as ServerSideMultipleScenario, ServerSideReturnRows as ServerSideReturnRowsScenario } from './server-selection';
import { ServerSideWithSearch as ServerSideWithSearchScenario, ServerSideWithSorting as ServerSideWithSortingScenario, CustomPageSize as CustomPageSizeScenario } from './server-query';
import { FastServerResponse as FastServerResponseScenario, SlowServerResponse as SlowServerResponseScenario, ServerSideWithErrors as ServerSideWithErrorsScenario } from './server-latency-and-errors';
import componentDescription from './docs/server-side-data.md?raw';

const meta: Meta<typeof LookupSelect> = {
  title: 'Components/LookupSelect/Server-side Data',
  component: LookupSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: componentDescription,
      },
    },
  },
  argTypes: {
    mode: {
      control: 'select',
      options: ['single', 'multiple'],
      description: 'Selection mode: single or multiple',
    },
    returnShape: {
      control: 'select',
      options: ['id-text', 'row', 'custom'],
      description: 'Shape of the returned value',
    },
    onChange: { action: 'changed' },
    onConfirm: { action: 'confirmed' },
    onCancel: { action: 'cancelled' },
    onSelectionChange: { action: 'selection-changed' },
    onQueryChange: { action: 'query-changed' },
  },
};

export default meta;

export const ServerSideSingle = ServerSideSingleScenario;
export const ServerSideMultiple = ServerSideMultipleScenario;
export const ServerSideWithSearch = ServerSideWithSearchScenario;
export const ServerSideWithSorting = ServerSideWithSortingScenario;
export const FastServerResponse = FastServerResponseScenario;
export const SlowServerResponse = SlowServerResponseScenario;
export const CustomPageSize = CustomPageSizeScenario;
export const ServerSideWithErrors = ServerSideWithErrorsScenario;
export const ServerSideReturnRows = ServerSideReturnRowsScenario;
