import type { Meta } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import '../../src/styles.css';
import { BasicSingle as BasicSingleScenario, WithDefaultValue as WithDefaultValueScenario } from './single-selection';
import { ReturnRowShape as ReturnRowShapeScenario, CustomReturnShape as CustomReturnShapeScenario } from './return-shapes';
import componentDescription from './docs/lookup-select.md?raw';

const meta: Meta<typeof LookupSelect> = {
  title: 'Components/LookupSelect',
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

export const BasicSingle = BasicSingleScenario;
export const WithDefaultValue = WithDefaultValueScenario;
export const ReturnRowShape = ReturnRowShapeScenario;
export const CustomReturnShape = CustomReturnShapeScenario;
