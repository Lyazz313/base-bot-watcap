import config from '../settings.js'

function getPteroConfig(type = 'private') {
  return type === 'public' ? config.pterodactyl.public : config.pterodactyl.private;
}

export async function createUser(username, email, name, password, type = 'private') {
  const ptero = getPteroConfig(type);
  
  const res = await fetch(`${ptero.domain}/api/application/users`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${ptero.apikey}`
    },
    body: JSON.stringify({
      email,
      username,
      first_name: name,
      last_name: 'Winner',
      root_admin: false,
      language: 'en',
      password
    })
  })
  
  const data = await res.json()
  if (data.errors) throw new Error(data.errors[0].detail)
  return data.attributes
}

export async function createServer(name, description, userId, specs, type = 'private') {
  const ptero = getPteroConfig(type);
  const { ram, disk, cpu } = specs

  const res = await fetch(`${ptero.domain}/api/application/servers`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${ptero.apikey}`
    },
    body: JSON.stringify({
      name,
      description,
      user: Number(userId),
      nest: Number(ptero.nestid), 
      egg: Number(ptero.egg),
      docker_image: 'ghcr.io/parkervcp/yolks:nodejs_20',
      startup: 'npm start',
      environment: {
        INST: 'npm',
        AUTO_UPDATE: '0',
        CMD_RUN: 'npm start'
      },
      limits: {
        memory: Number(ram),
        swap: 0,
        disk: Number(disk),
        io: 500,
        cpu: Number(cpu)
      },
      feature_limits: {
        databases: 1,
        backups: 1,
        allocations: 1
      },
      deploy: {
        locations: [Number(ptero.loc)],
        dedicated_ip: false,
        port_range: []
      },
      start_on_completion: true
    })
  })
  
  const data = await res.json()
  if (data.errors) throw new Error(data.errors[0].detail)
  return data.attributes
}