'use client';

import { type Dispatch, type SetStateAction } from 'react';

import { Checkbox, SelectField, Switch } from '@/components/ui/forms';

import { VISION_DEFICIENCY_CONTROLLER_ID } from '@/constants/id';
import { COLOR_SIMULATIONS, type SimulationId, VISION_SIMULATIONS } from '../constants';

interface Props {
  colorSimulationId: SimulationId | null;
  visionSimulationIds: SimulationId[];
  isImproved: boolean;
  onColorSimulationIdChange: Dispatch<SetStateAction<SimulationId | null>>;
  onVisionSimulationIdsChange: Dispatch<SetStateAction<SimulationId[]>>;
  onIsImprovedChange: Dispatch<SetStateAction<boolean>>;
  'aria-labelledby': string;
}

export const Controller = ({
  colorSimulationId,
  visionSimulationIds,
  isImproved,
  onColorSimulationIdChange,
  onVisionSimulationIdsChange,
  onIsImprovedChange,
  'aria-labelledby': ariaLabelledBy,
}: Readonly<Props>) => {
  return (
    <div
      className="border-secondary w640:px-16PX py-12PX px-8PX scroll-hint-y max-h-[25dvh] overflow-auto rounded-md border pb-3"
      tabIndex={-1}
      id={VISION_DEFICIENCY_CONTROLLER_ID}
      aria-labelledby={ariaLabelledBy}
      role="group"
    >
      <div className="w640:gap-x-24PX w640:flex w640:flex-wrap w640:items-center w640:gap-y-3">
        <SelectField
          label="色覚"
          inline
          value={colorSimulationId ?? ''}
          onChange={({ currentTarget }) => {
            onColorSimulationIdChange(
              COLOR_SIMULATIONS.find((simulation) => simulation.id === currentTarget.value)?.id ?? null,
            );
          }}
        >
          <option value="">再現なし</option>
          {COLOR_SIMULATIONS.map((simulation) => {
            return (
              <option key={simulation.id} value={simulation.id}>
                {`${simulation.label}（${simulation.chromeLabel}）`}
              </option>
            );
          })}
        </SelectField>

        <ul className="border-t-solid border-t-primary pt-12PX mt-12PX w640:border-0 w640:p-0 w640:m-0 space-y-2 border-t">
          {VISION_SIMULATIONS.map((simulation) => {
            return (
              <li key={simulation.id}>
                <Checkbox
                  label={`${simulation.label}（${simulation.chromeLabel}）`}
                  checked={visionSimulationIds.includes(simulation.id)}
                  onChange={({ currentTarget }) => {
                    onVisionSimulationIdsChange((ids) => {
                      return currentTarget.checked
                        ? [...ids, simulation.id]
                        : ids.filter((item) => item !== simulation.id);
                    });
                  }}
                />
              </li>
            );
          })}
        </ul>

        <div className="border-t-solid border-t-primary pt-12PX mt-12PX w640:border-0 w640:p-0 w640:m-0 w640:ml-auto space-y-2 border-t">
          <p className="ml-auto w-fit">
            <Switch label="改善例を表示" checked={isImproved} dispatch={onIsImprovedChange} />
          </p>
        </div>
      </div>
    </div>
  );
};
