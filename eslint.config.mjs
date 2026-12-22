import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import jsdoc from 'eslint-plugin-jsdoc';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig({
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/sw.ts'],
    extends: [
        js.configs.recommended,
        tseslint.configs.recommendedTypeChecked,
        importX.flatConfigs.recommended,
        importX.flatConfigs.typescript,
        prettier,
        reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
        globals: { ...globals.browser, ...globals.node },
        parserOptions: { projectService: true },
    },
    plugins: { jsdoc },
    settings: {
        'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
    rules: {
        '@typescript-eslint/array-type': 'warn',
        '@typescript-eslint/consistent-type-assertions': 'warn',
        '@typescript-eslint/consistent-type-imports': 'warn',
        '@typescript-eslint/dot-notation': 'warn',
        '@typescript-eslint/no-empty-function': 'warn',
        '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'always' }],
        '@typescript-eslint/no-floating-promises': 'off',
        '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }],
        '@typescript-eslint/no-shadow': ['warn', { hoist: 'all' }],
        '@typescript-eslint/no-unused-expressions': 'warn',
        '@typescript-eslint/no-unused-vars': [
            'warn',
            { argsIgnorePattern: '^_', caughtErrors: 'none' },
        ],
        '@typescript-eslint/no-unsafe-enum-comparison': 'off',
        // API errors are thrown as plain objects with a status
        '@typescript-eslint/only-throw-error': 'off',
        '@typescript-eslint/prefer-promise-reject-errors': 'off',
        '@typescript-eslint/prefer-for-of': 'warn',
        '@typescript-eslint/prefer-function-type': 'warn',
        '@typescript-eslint/prefer-namespace-keyword': 'warn',
        '@typescript-eslint/unified-signatures': 'warn',
        eqeqeq: ['warn', 'smart'],
        'guard-for-in': 'warn',
        // Checked by TypeScript, the rule doesn't know that esModuleInterop is on by default
        'import-x/default': 'off',
        'import-x/order': [
            'warn',
            {
                'newlines-between': 'always',
                alphabetize: { order: 'asc', caseInsensitive: true },
                groups: ['builtin', 'external', 'parent', 'sibling', 'index'],
            },
        ],
        'jsdoc/check-alignment': 'warn',
        'jsdoc/check-indentation': 'warn',
        'jsdoc/tag-lines': ['warn', 'any', { startLines: 1 }],
        'no-bitwise': 'warn',
        'no-caller': 'warn',
        'no-console': [
            'warn',
            {
                allow: [
                    'warn',
                    'dir',
                    'time',
                    'timeEnd',
                    'timeLog',
                    'trace',
                    'assert',
                    'clear',
                    'count',
                    'countReset',
                    'group',
                    'groupEnd',
                    'table',
                    'debug',
                    'info',
                    'dirxml',
                    'error',
                    'groupCollapsed',
                    'Console',
                    'profile',
                    'profileEnd',
                    'timeStamp',
                    'context',
                ],
            },
        ],
        'no-constant-condition': ['error', { checkLoops: false }],
        'no-eval': 'warn',
        'no-new-wrappers': 'warn',
        'no-throw-literal': 'warn',
        'no-undef-init': 'warn',
        'no-unused-labels': 'warn',
        'no-var': 'warn',
        'object-shorthand': 'warn',
        'one-var': ['warn', 'never'],
        'prefer-const': 'warn',
        radix: 'warn',
    },
});
