import type { Meta } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import '../../src/styles.css';
import { BasicMultiple as BasicMultipleScenario, WithPreselectedValues as WithPreselectedValuesScenario, MultipleWithSearch as MultipleWithSearchScenario } from './multiple-selection';
import { MultipleReturnRows as MultipleReturnRowsScenario, MultipleCustomReturn as MultipleCustomReturnScenario } from './multiple-return-shapes';
import { MultipleWithCustomCells as MultipleWithCustomCellsScenario } from './multiple-custom-cells';
import { MultipleLargeDataset as MultipleLargeDatasetScenario } from './multiple-large-dataset';
import componentDescription from './docs/multiple-selection.md?raw';

const meta: Meta<typeof LookupSelect> = {
  title: 'Components/LookupSelect/Multiple Selection',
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
  },
};

export default meta;

export const BasicMultiple = BasicMultipleScenario;
export const WithPreselectedValues = WithPreselectedValuesScenario;
export const MultipleReturnRows = MultipleReturnRowsScenario;
export const MultipleCustomReturn = MultipleCustomReturnScenario;
export const MultipleWithCustomCells = MultipleWithCustomCellsScenario;
export const MultipleLargeDataset = MultipleLargeDatasetScenario;
export const MultipleWithSearch = MultipleWithSearchScenario;
