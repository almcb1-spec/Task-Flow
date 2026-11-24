import Joi from 'joi';
import { HttpError } from '../utils/http-error.js';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/constants.js';
import { isValidDateOnly } from '../utils/task-state.js';

const memberName = Joi.string().trim().min(2).max(80)
  .pattern(/^(?:@[A-Za-z0-9][A-Za-z0-9._-]*|[\p{L}][\p{L}\p{M} .'-]*)$/u);
const dateOnly = Joi.string().custom((value, helpers) => (
  isValidDateOnly(value) ? value : helpers.error('date.invalid')
)).messages({
  'date.invalid': '"{{#label}}" deve ser uma data válida no formato AAAA-MM-DD.',
});
const identifier = Joi.string().trim().min(1).max(128);
const projectTask = Joi.object({
  titulo: Joi.string().trim().min(1).max(160).required(),
  descricao: Joi.string().trim().max(2000).allow('').default(''),
  responsavel: memberName.required(),
  prazo: dateOnly.required(),
});
const memberTask = Joi.object({
  titulo: Joi.string().trim().min(1).max(160).required(),
  descricao: Joi.string().trim().max(2000).allow('').default(''),
  prazo: dateOnly.required(),
});

export const schemas = {
  createProject: Joi.object({
    nome: Joi.string().trim().min(2).max(120).required(),
    descricao: Joi.string().trim().max(1000).allow('').required(),
    integrantes: Joi.array()
      .items(memberName)
      .min(2)
      .max(6)
      .unique((left, right) => left.toLocaleLowerCase() === right.toLocaleLowerCase())
      .required(),
    tarefas: Joi.array().items(projectTask).max(100).default([]),
  }),
  updateProject: Joi.object({
    nome: Joi.string().trim().min(2).max(120),
    descricao: Joi.string().trim().max(1000).allow(''),
  }).min(1),
  createMember: Joi.object({
    nome: memberName.required(),
    tarefa: memberTask.required(),
  }),
  createTask: Joi.object({
    titulo: Joi.string().trim().min(1).max(160).required(),
    descricao: Joi.string().trim().max(2000).allow('').required(),
    responsavelId: identifier.required(),
    prazo: dateOnly.required(),
  }),
  updateTask: Joi.object({
    titulo: Joi.string().trim().min(1).max(160),
    descricao: Joi.string().trim().max(2000).allow(''),
    responsavelId: identifier,
    prazo: dateOnly,
  }).min(1),
  updateStatus: Joi.object({
    status: Joi.string().valid(...TASK_STATUSES).required(),
  }),
  updateAssignee: Joi.object({
    responsavelId: identifier.required(),
  }),
  confirm: Joi.object({
    confirmacao: Joi.boolean().valid(true).required(),
  }),
  taskFilters: Joi.object({
    status: Joi.string().valid(...TASK_STATUSES),
    prioridade: Joi.string().valid(...TASK_PRIORITIES),
    responsavelId: identifier,
    prazoDe: dateOnly,
    prazoAte: dateOnly,
    atrasada: Joi.string().valid('true', 'false'),
  }),
};

export function validate(schema, input) {
  const { error, value } = schema.validate(input, {
    abortEarly: false,
    convert: true,
    stripUnknown: false,
  });

  if (error) {
    const details = error.details.map(({ message, path }) => ({
      campo: path.join('.'),
      mensagem: message,
    }));

    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Os dados enviados são inválidos.',
      details,
    );
  }

  return value;
}

export function validateDateRange(filters) {
  if (filters.prazoDe && filters.prazoAte && filters.prazoDe > filters.prazoAte) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'prazoDe não pode ser posterior a prazoAte.',
    );
  }
}
