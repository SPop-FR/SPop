import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: './openapi.json',
  output: './src/client',
  plugins: [
    { name: '@hey-api/client-angular' },
    { name: '@hey-api/typescript', case: 'preserve', enums: 'javascript' },
    {
      name: '@hey-api/sdk',
      operations: {
        strategy: 'byTags',
        methods: 'static',
        containerName: '{{name}}Service',
        methodName: (name: string): string => name.replace(/^[^-]*-/, ''),
      },
    },
  ],
});
