import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';

import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('todos')
  getTodos(): { id: number; title: string; description: string }[] {
    return this.appService.getAll();
  }

  @Post('todos')
  create(@Body() createTodoDto: { title: string; description: string }) {
    return this.appService.createTodo(createTodoDto);
  }

  @Put('todos/:id')
  update(
    @Param('id') id: string,
    @Body() updateTodoDto: { title: string; description: string },
  ) {
    return this.appService.updateTodo(+id, updateTodoDto);
  }

  @Delete('todos/:id')
  delete(@Param('id') id: string) {
    return this.appService.deleteTodo(+id);
  }
}
