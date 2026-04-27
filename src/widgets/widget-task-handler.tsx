'use no memo';

import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { HabitSummaryWidget } from './HabitSummaryWidget';
import { loadWidgetSummary } from './widget-data';

export const widgetTaskHandler = async ({
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) => {
  if (
    widgetAction === 'WIDGET_ADDED' ||
    widgetAction === 'WIDGET_UPDATE' ||
    widgetAction === 'WIDGET_RESIZED'
  ) {
    const summary = await loadWidgetSummary();
    renderWidget(<HabitSummaryWidget summary={summary} />);
  }
};
