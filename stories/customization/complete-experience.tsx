import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { teamMembers, teamColumns, teamMapper } from '../fixtures/team-members';
import CompleteCustomExperienceDescription from './docs/complete-custom-experience.md?raw';
import { renderTeamDialog } from './team-dialog';
import { renderTeamSearch } from './team-search';
import { renderTeamGrid } from './team-grid';
import { renderTeamFooter } from './team-footer';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Complete Custom Experience - All render props combined
export const CompleteCustomExperience: Story = {
  args: {
    data: teamMembers,
    columns: teamColumns,
    mapper: teamMapper,
    mode: 'multiple',

    // Custom Modal
    renderModal: renderTeamDialog,

    // Custom Search
    renderSearch: renderTeamSearch,

    // Custom Grid
    renderGrid: renderTeamGrid,

    // Custom Footer
    renderFooter: renderTeamFooter,
  },
  parameters: {
    docs: {
      description: {
        story: CompleteCustomExperienceDescription,
      },
    },
  },
};
