module.exports = {
  apps: [
    {
      name: 'aegis-command-center',
      port: '3000',
      exec_mode: 'cluster',
      instances: 'max', // Runs a cluster on all available CPU threads
      script: './.output/server/index.mjs',
      env: {
        NODE_ENV: 'production',
        DATABASE_URL: 'file:./prisma/prod.db' // Keeps SQLite outside Prisma client artifacts
      }
    }
  ]
}
