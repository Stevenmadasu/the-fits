import 'react-native-get-random-values';
import { registerRootComponent } from 'expo';
import { LogBox } from 'react-native';

// Suppress warnings early
LogBox.ignoreLogs([
    /SafeAreaView has been deprecated/,
]);

console.log('Index.ts: Importing App');
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
