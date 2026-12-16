'use client';

import { useId, useState } from 'react';

import { Heading } from '@/components/ui/headings/Heading';

import { getFilterId, SIMULATIONS, type SimulationId } from './constants';
import { Controller, SampleContent } from './parts';
import { SAMPLES } from './samples';

const SimulationFilters = () => {
  return (
    // display: none にすると Safari で filter の参照先が解決されない
    <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
      <defs>
        {SIMULATIONS.map(({ id, filter }) => {
          return (
            <filter key={id} id={getFilterId(id)} colorInterpolationFilters="linearRGB">
              {filter.type === 'matrix' && <feColorMatrix values={filter.values} />}
              {filter.type === 'blur' && <feGaussianBlur stdDeviation={filter.stdDeviation} />}
              {filter.type === 'gamma' && (
                <feComponentTransfer>
                  <feFuncR type="gamma" offset={filter.offset} />
                  <feFuncG type="gamma" offset={filter.offset} />
                  <feFuncB type="gamma" offset={filter.offset} />
                </feComponentTransfer>
              )}
            </filter>
          );
        })}
      </defs>
    </svg>
  );
};

export const VisionDeficiencyPlayground = () => {
  const [colorSimulationId, setColorSimulationId] = useState<SimulationId | null>(null);
  const [visionSimulationIds, setVisionSimulationIds] = useState<SimulationId[]>([]);
  const [isImproved, setIsImproved] = useState(false);

  // Chrome は1種類ずつしかエミュレートできないが、ここでは重ねがけを許し、SIMULATIONS の並び順で適用する
  const activeSimulations = SIMULATIONS.filter((simulation) => {
    return simulation.id === colorSimulationId || visionSimulationIds.includes(simulation.id);
  });
  const caption =
    activeSimulations.length === 0 ? '再現なし' : activeSimulations.map((simulation) => simulation.label).join(' + ');

  const id = useId();

  return (
    <>
      {SAMPLES.map((sample) => {
        return (
          <SampleContent
            key={sample.id}
            sample={sample}
            activeSimulations={activeSimulations}
            caption={caption}
            isImproved={isImproved}
          />
        );
      })}

      <Heading level={2} id={id}>
        表示切り替えUI
      </Heading>

      <div className="shadow-sticky w640:bottom-16PX bottom-8PX sticky z-10 mt-8">
        <Controller
          aria-labelledby={id}
          colorSimulationId={colorSimulationId}
          visionSimulationIds={visionSimulationIds}
          isImproved={isImproved}
          onColorSimulationIdChange={setColorSimulationId}
          onVisionSimulationIdsChange={setVisionSimulationIds}
          onIsImprovedChange={setIsImproved}
        />
      </div>

      <SimulationFilters />
    </>
  );
};
