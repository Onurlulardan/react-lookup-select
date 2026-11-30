import type { Meta } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import '../../src/styles.css';
import { SmallDataset_1K as SmallDataset_1KScenario, MediumDataset_5K as MediumDataset_5KScenario, LargeDataset_10K as LargeDataset_10KScenario, ExtraLargeDataset_25K as ExtraLargeDataset_25KScenario } from './dataset-sizes';
import { MultipleSelection_10K as MultipleSelection_10KScenario, NonVirtualized_1K as NonVirtualized_1KScenario, SearchPerformance_10K as SearchPerformance_10KScenario } from './virtualization-modes';
import { DetailedColumns_5K as DetailedColumns_5KScenario, CustomRowHeight as CustomRowHeightScenario, MixedContent_5K as MixedContent_5KScenario } from './row-rendering';
import componentDescription from './docs/virtualization.md?raw';

const meta: Meta<typeof LookupSelect> = {
  title: 'Components/LookupSelect/Virtualization',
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
    virtualization: {
      control: 'boolean',
      description: 'Enable virtualization for large datasets',
    },
    virtualRowHeight: {
      control: 'number',
      description: 'Fixed row height for virtualization (px)',
    },
    virtualContainerHeight: {
      control: 'number',
      description: 'Virtual container height (px)',
    },
    onChange: { action: 'changed' },
    onConfirm: { action: 'confirmed' },
    onCancel: { action: 'cancelled' },
    onSelectionChange: { action: 'selection-changed' },
  },
};

export default meta;

export const SmallDataset_1K = SmallDataset_1KScenario;
export const MediumDataset_5K = MediumDataset_5KScenario;
export const LargeDataset_10K = LargeDataset_10KScenario;
export const ExtraLargeDataset_25K = ExtraLargeDataset_25KScenario;
export const MultipleSelection_10K = MultipleSelection_10KScenario;
export const DetailedColumns_5K = DetailedColumns_5KScenario;
export const NonVirtualized_1K = NonVirtualized_1KScenario;
export const CustomRowHeight = CustomRowHeightScenario;
export const SearchPerformance_10K = SearchPerformance_10KScenario;
export const MixedContent_5K = MixedContent_5KScenario;
