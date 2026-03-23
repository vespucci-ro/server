module.exports = {
  apps : [
    {
      name: "ragemp-watch",
      script: "npm",
      args: "run watch",
      cwd: "/root/server",
    },
    {
      name: "ragemp-server",
      script: "./ragemp-server",
      cwd: "/root/server",
    },
    {
      name: "ragemp-cef",
      script: "npm",
      args: "run dev",
      cwd: "/root/server/cef",
    }
  ]
};
