import { Global, Module } from '@nestjs/common';
import { prisma } from '@customer-ai/database';

export const PRISMA = Symbol('PRISMA');

@Global()
@Module({
  providers: [{ provide: PRISMA, useValue: prisma }],
  exports: [PRISMA],
})
export class PrismaModule {}
