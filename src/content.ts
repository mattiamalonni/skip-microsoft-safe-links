import { getDestination } from "./safe-link";

const destination = getDestination(window.location.search);

if (destination) {
  window.location.replace(destination);
}
