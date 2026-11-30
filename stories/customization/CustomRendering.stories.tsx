import type { Meta } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import '../../src/styles.css';
import { CustomCells as CustomCellsScenario, RichProductDisplay as RichProductDisplayScenario } from './product-cells';
import { CustomTriggerRender as CustomTriggerRenderScenario } from './custom-trigger';
import { MultipleCustomReturn as MultipleCustomReturnScenario } from './custom-return-shape';
import { InteractiveCells as InteractiveCellsScenario } from './interactive-cells';
import { CustomModalExample as CustomModalExampleScenario } from './custom-modal';
import { CustomGridCards as CustomGridCardsScenario } from './card-grid';
import { CompleteCustomExperience as CompleteCustomExperienceScenario } from './complete-experience';
import { ThemedCustomRender as ThemedCustomRenderScenario } from '../theming/themed-custom-render';
import componentDescription from './docs/custom-rendering.md?raw';

const meta: Meta<typeof LookupSelect> = {
  title: 'Components/LookupSelect/Custom Rendering',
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

export const CustomCells = CustomCellsScenario;
export const CustomTriggerRender = CustomTriggerRenderScenario;
export const RichProductDisplay = RichProductDisplayScenario;
export const MultipleCustomReturn = MultipleCustomReturnScenario;
export const ThemedCustomRender = ThemedCustomRenderScenario;
export const InteractiveCells = InteractiveCellsScenario;
export const CustomModalExample = CustomModalExampleScenario;
export const CustomGridCards = CustomGridCardsScenario;
export const CompleteCustomExperience = CompleteCustomExperienceScenario;
