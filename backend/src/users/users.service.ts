import { Injectable } from '@nestjs/common';
import { promises as fs } from 'node:fs';
import { join } from 'node:path';

export type StoredUser = {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class UsersService {
  private readonly usersFilePath = join(process.cwd(), 'data', 'users.json');

  private async readUsers() {
    try {
      const raw = await fs.readFile(this.usersFilePath, 'utf8');
      return JSON.parse(raw) as StoredUser[];
    } catch (error) {
      const maybeError = error as NodeJS.ErrnoException;

      if (maybeError.code === 'ENOENT') {
        await fs.mkdir(join(process.cwd(), 'data'), { recursive: true });
        await fs.writeFile(this.usersFilePath, '[]', 'utf8');
        return [];
      }

      throw error;
    }
  }

  private async writeUsers(users: StoredUser[]) {
    await fs.writeFile(
      this.usersFilePath,
      JSON.stringify(users, null, 2),
      'utf8',
    );
  }

  async findByEmail(email: string) {
    const users = await this.readUsers();
    return (
      users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }

  async findById(id: number) {
    const users = await this.readUsers();
    return users.find((user) => user.id === id) ?? null;
  }

  async createUser(data: { name: string; email: string; password: string }) {
    const users = await this.readUsers();
    const nextId = Math.max(0, ...users.map((user) => user.id)) + 1;
    const timestamp = new Date().toISOString();

    const newUser: StoredUser = {
      id: nextId,
      name: data.name,
      email: data.email,
      password: data.password,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    users.push(newUser);
    await this.writeUsers(users);

    return newUser;
  }
}
