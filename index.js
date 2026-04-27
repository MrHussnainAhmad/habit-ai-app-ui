import { registerRootComponent } from 'expo';
import { Platform, NativeModules } from 'react-native';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import App from './App';
import { widgetTaskHandler } from './src/widgets/widget-task-handler';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
if (Platform.OS === 'android' && NativeModules?.AndroidWidget) {
  registerWidgetTaskHandler(widgetTaskHandler);
}
registerRootComponent(App);
