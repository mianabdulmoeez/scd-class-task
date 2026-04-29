import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  private todos: { id: number; title: string; description: string }[] = [
    { id: 1, title: 'Sample Title 1', description: 'Desc 1' },
    { id: 2, title: 'Sample Title 2', description: 'Desc 2' },
    { id: 3, title: 'Sample Title 3', description: 'Desc 3' },
  ];

  getAll(): { id: number; title: string; description: string }[] {
    return this.todos;
  }

  createTodo(createTodoDto: { title: string; description: string }): {
    id: number;
    title: string;
    description: string;
  } {
    const newId = Math.max(...this.todos.map((t) => t.id), 0) + 1;
    const newTodo = { id: newId, ...createTodoDto };
    this.todos.push(newTodo);
    return newTodo;
  }

  updateTodo(
    id: number,
    updateTodoDto: { title: string; description: string },
  ): { id: number; title: string; description: string } | null {
    const todo = this.todos.find((t) => t.id === id);
    if (!todo) return null;
    Object.assign(todo, updateTodoDto);
    return todo;
  }

  deleteTodo(id: number): boolean {
    const index = this.todos.findIndex((t) => t.id === id);
    if (index === -1) return false;
    this.todos.splice(index, 1);
    return true;
  }
}
