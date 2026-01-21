//TODO  import prisma from './prisma';

import admins from './admins';

async function main() {
  await admins();
  //,,, other seeds
}

main()
  .catch((e) => console.error('Seeds Error', e))
  .finally(() => {
  });// TODO prisma.$disconnect()
