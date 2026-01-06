import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  vus: 50,                  // 50 virtual users
  duration: '30s',          // Run for 30 seconds
  noConnectionReuse: true,  // Forces Nginx to re-balance every single request
};

export default function () {
  // We hit both to see how the system handles a mix of traffic
  http.get('http://gateway:80/heavy');
  http.get('http://gateway:80/');
  
  sleep(1);
}