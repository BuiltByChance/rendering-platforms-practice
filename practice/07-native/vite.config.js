import {defineConfig} from 'vite';
export default defineConfig({
  resolve:{alias:[{find:/^react-native$/,replacement:'react-native-web'}]}
});
