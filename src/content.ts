import { getDestination } from './safe-link.ts';
import { getSettings } from './settings.ts';

const destination = getDestination(window.location.href);

if (destination) {
  void getSettings().then(({ skip }) => {
    if (skip) window.location.replace(destination);
  });
}
