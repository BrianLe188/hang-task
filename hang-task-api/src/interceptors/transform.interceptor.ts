import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from 'src/common/api-response';

interface TransformResponse<T> {
  data: T;
  message: string;
  statusCode: number;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<ApiResponse<T>>,
  ): Observable<TransformResponse<T>> {
    return next.handle().pipe(
      map((data) => ({
        data: data.result,
        message: data.message,
        statusCode: data.statusCode,
      })),
    );
  }
}
