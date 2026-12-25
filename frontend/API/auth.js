import axios from "axios";
import { server } from "./base";
const api = `${server}/api/auth/login`
export default {login: (data)=> axios.post(`${api}`,data)}