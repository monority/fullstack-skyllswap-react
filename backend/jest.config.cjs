module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/__tests__/**/*.test.js'],
    setupFiles: ['./__tests__/setup.js'],
    clearMocks: true,
    restoreMocks: true,
    collectCoverage: false,
    // Plancher anti-régression calibré sur la couverture actuelle (~77/61 %) ;
    // à relever au fil des ajouts de tests.
    coverageThreshold: {
        global: {
            statements: 70,
            branches: 55,
            functions: 70,
            lines: 70,
        },
    },
    transform: {
        '^.+\\.tsx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }],
    },
    testTimeout: 10000,
};
