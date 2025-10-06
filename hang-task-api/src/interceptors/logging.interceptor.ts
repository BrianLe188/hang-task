import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const now = Date.now();
    const request: Request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.originalUrl;

    console.log(`Incoming Request: [${method}] ${url}`);

    return next
      .handle()
      .pipe(
        tap(() =>
          console.log(
            `Outgoing Response: [${method}] ${url} - ${Date.now() - now}ms`,
          ),
        ),
      );
  }
}
