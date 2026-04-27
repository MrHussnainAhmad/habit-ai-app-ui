'use no memo';

import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

export type HabitSummary = {
  total: number;
  done: number;
  skipped: number;
  updatedAt?: string;
};

const clamp = (value: number) => (Number.isFinite(value) ? Math.max(0, value) : 0);

export const HabitSummaryWidget = ({
  summary,
}: {
  summary: HabitSummary;
}) => {
  const total = clamp(summary?.total ?? 0);
  const done = clamp(summary?.done ?? 0);
  const skipped = clamp(summary?.skipped ?? 0);

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        padding: 14,
        backgroundColor: '#0B1220',
        borderRadius: 24,
      }}
    >
      <TextWidget
        text="AI Habit Tracker"
        style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}
      />
      <FlexWidget
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginTop: 8,
        }}
      >
        <FlexWidget>
          <TextWidget
            text="Habits"
            style={{ color: '#93A3B8', fontSize: 11 }}
          />
          <TextWidget
            text={`${total}`}
            style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '700' }}
          />
        </FlexWidget>
        <TextWidget
          text="Today"
          style={{ color: '#93A3B8', fontSize: 11 }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          flexDirection: 'row',
          flexGap: 8,
          marginTop: 10,
        }}
      >
        <FlexWidget
          style={{
            flex: 1,
            padding: 10,
            backgroundColor: '#ECFDF3',
            borderRadius: 14,
          }}
        >
          <TextWidget
            text="Done"
            style={{ color: '#065F46', fontSize: 11 }}
          />
          <TextWidget
            text={`${done}`}
            style={{ color: '#064E3B', fontSize: 18, fontWeight: '700' }}
          />
        </FlexWidget>
        <FlexWidget
          style={{
            flex: 1,
            padding: 10,
            backgroundColor: '#FFF4F4',
            borderRadius: 14,
          }}
        >
          <TextWidget
            text="Skipped"
            style={{ color: '#991B1B', fontSize: 11 }}
          />
          <TextWidget
            text={`${skipped}`}
            style={{ color: '#7F1D1D', fontSize: 18, fontWeight: '700' }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
};
