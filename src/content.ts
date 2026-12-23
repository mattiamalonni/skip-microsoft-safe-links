import { getDestination } from './safe-link.ts';

const destination = getDestination(window.location.search);

if (destination) {
  window.location.replace(destination);
}
