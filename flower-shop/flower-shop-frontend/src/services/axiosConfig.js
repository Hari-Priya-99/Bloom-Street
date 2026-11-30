import axios from 'axios'

const axiosConfig = async (method, url, body, headers) => {
  const configObj = { method, url, data: body, headers }
  return await axios(configObj)
    .then((res) => res)
    .catch((err) => err)
}

export default axiosConfig
