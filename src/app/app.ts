import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import JSON5 from 'json5';

interface KeyDetail {
  key: string;
  type: string;
  value: string;
  details: string;
  isExpandable: boolean;
  children?: KeyDetail[];
}

interface JsonInfo {
  type: string;
  keys?: string[];
  length?: number;
  size: number;
  keyDetails?: KeyDetail[];
}

interface JsonSchema {
  type: string;
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  required?: string[];
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, JsonPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('json-verify-pro');
  protected jsonInput = signal('');
  protected jsonError = signal<string | null>(null);
  protected jsonErrorUserFriendly = signal<string | null>(null);
  protected jsonInfo = signal<JsonInfo | null>(null);
  protected jsonSchema = signal<JsonSchema | null>(null);
  protected showSchema = signal(false);
  protected isValid = signal<boolean | null>(null);
  protected expandedKeys = signal<Set<string>>(new Set());
  protected parsedJson = signal<unknown>(null);
  protected schemaCopied = signal(false);
  protected jsonCopied = signal(false);
  protected isEnglish = signal(false);
  protected isDarkMode = signal(true);
  protected fixFailed = signal(false);

  protected translations = {
    pt: {
      title: 'JSON Validator',
      subtitle: 'Cole seu JSON abaixo para validar',
      placeholder: '{"nome": "exemplo", "idade": 25}',
      validate: 'Validar',
      format: 'Formatar',
      showSchema: 'Mostrar Schema',
      hideSchema: 'Ocultar Schema',
      clear: 'Limpar',
      validJson: 'JSON Válido!',
      invalidJson: 'JSON Inválido',
      type: 'Tipo',
      size: 'Tamanho',
      bytes: 'Tamanho (bytes)',
      keysDetails: 'Detalhes das Chaves',
      key: 'Chave',
      value: 'Valor',
      details: 'Detalhes',
      schema: 'Schema JSON',
      whatHappened: 'O que aconteceu?',
      technicalDetails: 'Detalhes técnicos',
      copyJson: 'Copiar JSON',
      copySchema: 'Copiar Schema',
      copied: 'Copiado!',
      minify: 'Compactar',
      fix: 'Corrigir',
      fixFailed: 'Impossível Corrigir!',
      upload: 'Abrir Arquivo',
      download: 'Baixar JSON',
    },
    en: {
      title: 'JSON Validator',
      subtitle: 'Paste your JSON below to validate',
      placeholder: '{"name": "example", "age": 25}',
      validate: 'Validate',
      format: 'Format',
      showSchema: 'Show Schema',
      hideSchema: 'Hide Schema',
      clear: 'Clear',
      validJson: 'Valid JSON!',
      invalidJson: 'Invalid JSON',
      type: 'Type',
      size: 'Size',
      bytes: 'Size (bytes)',
      keysDetails: 'Keys Details',
      key: 'Key',
      value: 'Value',
      details: 'Details',
      schema: 'JSON Schema',
      whatHappened: 'What happened?',
      technicalDetails: 'Technical details',
      copyJson: 'Copy JSON',
      copySchema: 'Copy Schema',
      copied: 'Copied!',
      minify: 'Compact',
      fix: 'Fix JSON',
      fixFailed: 'Could not fix!',
      upload: 'Open File',
      download: 'Download JSON',
    },
  };

  t(key: keyof typeof this.translations.pt): string {
    return this.translations[this.isEnglish() ? 'en' : 'pt'][key];
  }

  toggleLanguage(): void {
    this.isEnglish.set(!this.isEnglish());
  }

  toggleDarkMode(): void {
    this.isDarkMode.set(!this.isDarkMode());
    if (this.isDarkMode()) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }

  private friendlyErrors: Record<string, { pt: string; en: string }> = {
    'Unexpected end of JSON input': {
      pt: 'O JSON está incompleto. Faltam caracteres no final.',
      en: 'JSON is incomplete. Missing characters at the end.',
    },
    'Unexpected token': {
      pt: 'Há um caractere inesperado que não pertence ao JSON.',
      en: 'There is an unexpected character that does not belong in JSON.',
    },
    'Expected property name': {
      pt: 'Falta o nome de uma propriedade.',
      en: 'Property name is missing.',
    },
    "Expected '\"' after property name": {
      pt: 'Falta as aspas para fechar o nome da propriedade.',
      en: 'Quotes are missing to close the property name.',
    },
    "Expected ':' after property name": {
      pt: 'Falta os dois pontos (:) entre a chave e o valor.',
      en: 'Missing colon (:) between key and value.',
    },
    'Unexpected comma': {
      pt: 'Há uma vírgula em lugar errado.',
      en: 'There is a comma in the wrong place.',
    },
    "Unexpected token ','": {
      pt: 'Há uma vírgula em lugar errado.',
      en: 'There is a comma in the wrong place.',
    },
    "Unexpected token '}'": {
      pt: 'Há uma vírgula a mais antes de fechar o objeto.',
      en: 'There is an extra comma before closing the object.',
    },
    "Unexpected token ']'": {
      pt: 'Há uma vírgula a mais antes de fechar o array.',
      en: 'There is an extra comma before closing the array.',
    },
    'Expected value': { pt: 'Falta um valor neste ponto.', en: 'Value is missing at this point.' },
    "Expected ':'": {
      pt: 'Faltam os dois pontos (:) entre a chave e o valor.',
      en: 'Missing colon (:) between key and value.',
    },
    'JSON Parse error': { pt: 'Erro ao analisar o JSON.', en: 'Error parsing JSON.' },
  };

  validateJson(): void {
    const input = this.jsonInput();

    if (!input.trim()) {
      this.isValid.set(null);
      this.jsonError.set(null);
      this.jsonErrorUserFriendly.set(null);
      this.jsonInfo.set(null);
      this.jsonSchema.set(null);
      this.parsedJson.set(null);
      this.expandedKeys.set(new Set());
      return;
    }

    try {
      const parsed = JSON.parse(input);
      this.parsedJson.set(parsed);
      this.isValid.set(true);
      this.jsonError.set(null);
      this.jsonErrorUserFriendly.set(null);
      const info = this.getJsonInfo(parsed);
      this.jsonInfo.set(info);
      this.jsonSchema.set(this.generateSchema(parsed));
    } catch (e) {
      this.isValid.set(false);
      const error = e as SyntaxError;
      this.jsonError.set(error.message);
      this.jsonErrorUserFriendly.set(this.getFriendlyError(error.message));
      this.jsonInfo.set(null);
      this.jsonSchema.set(null);
      this.parsedJson.set(null);
      this.expandedKeys.set(new Set());
    }
  }

  private getFriendlyError(errorMessage: string): string {
    const lang = this.isEnglish() ? 'en' : 'pt';
    for (const [key, value] of Object.entries(this.friendlyErrors)) {
      if (errorMessage.includes(key)) {
        return value[lang];
      }
    }

    const positionMatch = errorMessage.match(/at position (\d+)/);
    const lineMatch = errorMessage.match(/line (\d+) column (\d+)/);

    if (positionMatch || lineMatch) {
      return lang === 'pt'
        ? 'O JSON contém um erro de sintaxe. Verifique se todas as chaves e valores estão corretos.'
        : 'JSON contains a syntax error. Check if all keys and values are correct.';
    }

    return lang === 'pt'
      ? 'O JSON digitado não é válido. Verifique a sintaxe e tente novamente.'
      : 'The JSON you entered is invalid. Check the syntax and try again.';
  }

  private getJsonInfo(parsed: unknown): JsonInfo {
    const jsonString = JSON.stringify(parsed);
    const size = new Blob([jsonString]).size;

    if (parsed === null) {
      return { type: 'null', size };
    }

    if (Array.isArray(parsed)) {
      const isArrayOfObjects = parsed.every(
        (item) => typeof item === 'object' && item !== null && !Array.isArray(item),
      );

      const keyDetails: KeyDetail[] = parsed.map((item, index) => {
        const isExpandable = typeof item === 'object' && item !== null && !Array.isArray(item);
        const children = isExpandable
          ? this.getObjectKeyDetails(item as Record<string, unknown>)
          : undefined;

        return {
          key: `[${index}]`,
          type: this.getType(item),
          value: this.getValuePreview(item),
          details: this.getDetails(item),
          isExpandable,
          children,
        };
      });

      return {
        type: 'array',
        length: parsed.length,
        keys: parsed.map((_, i) => `[${i}]`),
        size,
        keyDetails,
      };
    }

    if (typeof parsed === 'object') {
      const keys = Object.keys(parsed);
      const keyDetails: KeyDetail[] = keys.map((key) => {
        const value = (parsed as Record<string, unknown>)[key];
        const isArrayOfObjects =
          Array.isArray(value) &&
          value.every((item) => typeof item === 'object' && item !== null && !Array.isArray(item));
        const isExpandable =
          isArrayOfObjects ||
          (typeof value === 'object' && value !== null && !Array.isArray(value));

        let children: KeyDetail[] | undefined;
        if (isExpandable) {
          if (Array.isArray(value)) {
            children = value.map((item, index) => {
              const childIsExpandable =
                typeof item === 'object' && item !== null && !Array.isArray(item);
              const grandChildren = childIsExpandable
                ? this.getObjectKeyDetails(item as Record<string, unknown>)
                : undefined;
              return {
                key: `[${index}]`,
                type: this.getType(item),
                value: this.getValuePreview(item),
                details: this.getDetails(item),
                isExpandable: childIsExpandable,
                children: grandChildren,
              };
            });
          } else {
            children = this.getObjectKeyDetails(value as Record<string, unknown>);
          }
        }

        return {
          key,
          type: this.getType(value),
          value: this.getValuePreview(value),
          details: this.getDetails(value),
          isExpandable,
          children,
        };
      });

      return {
        type: 'object',
        keys,
        length: keys.length,
        size,
        keyDetails,
      };
    }

    return { type: typeof parsed, size };
  }

  private getObjectKeyDetails(obj: Record<string, unknown>): KeyDetail[] {
    return Object.keys(obj).map((key) => {
      const value = obj[key];
      const isExpandable = typeof value === 'object' && value !== null && !Array.isArray(value);
      const children = isExpandable
        ? this.getObjectKeyDetails(value as Record<string, unknown>)
        : undefined;

      return {
        key,
        type: this.getType(value),
        value: this.getValuePreview(value),
        details: this.getDetails(value),
        isExpandable,
        children,
      };
    });
  }

  private getType(value: unknown): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
  }

  private getValuePreview(value: unknown): string {
    if (value === null) return 'null';
    if (typeof value === 'string')
      return `"${value.length > 30 ? value.slice(0, 30) + '...' : value}"`;
    if (typeof value === 'object')
      return JSON.stringify(value).length > 50
        ? JSON.stringify(value).slice(0, 50) + '...'
        : JSON.stringify(value);
    return String(value);
  }

  private getDetails(value: unknown): string {
    if (value === null) return 'Valor nulo';
    if (Array.isArray(value)) return `${value.length} elemento${value.length !== 1 ? 's' : ''}`;
    if (typeof value === 'object')
      return `${Object.keys(value).length} propriedade${Object.keys(value).length !== 1 ? 's' : ''}`;
    if (typeof value === 'string')
      return `${value.length} caractere${value.length !== 1 ? 's' : ''}`;
    if (typeof value === 'number') return `Valor numérico`;
    if (typeof value === 'boolean') return value ? 'Verdadeiro' : 'Falso';
    return '';
  }

  private generateSchema(parsed: unknown): JsonSchema {
    if (parsed === null) {
      return { type: 'null' };
    }

    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        return { type: 'array', items: { type: 'unknown' } };
      }
      return {
        type: 'array',
        items: this.generateSchema(parsed[0]),
      };
    }

    if (typeof parsed === 'object') {
      const properties: Record<string, JsonSchema> = {};
      const required: string[] = [];

      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        properties[key] = this.generateSchema(value);
        required.push(key);
      }

      return { type: 'object', properties, required };
    }

    return { type: typeof parsed };
  }

  clearInput(): void {
    this.jsonInput.set('');
    this.isValid.set(null);
    this.jsonError.set(null);
    this.jsonErrorUserFriendly.set(null);
    this.jsonInfo.set(null);
    this.jsonSchema.set(null);
    this.parsedJson.set(null);
    this.expandedKeys.set(new Set());
  }

  formatJson(): void {
    try {
      const parsed = JSON.parse(this.jsonInput());
      this.jsonInput.set(JSON.stringify(parsed, null, 2));
      this.validateJson();
    } catch {}
  }

  minifyJson(): void {
    try {
      const parsed = JSON.parse(this.jsonInput());
      this.jsonInput.set(JSON.stringify(parsed));
      this.validateJson();
    } catch {}
  }

  fixJson(): void {
    try {
      const input = this.jsonInput();
      if (!input.trim()) return;
      const parsed = JSON5.parse(input);
      this.jsonInput.set(JSON.stringify(parsed, null, 2));
      this.validateJson();
      this.fixFailed.set(false);
    } catch (e) {
      this.validateJson();
      this.fixFailed.set(true);
      setTimeout(() => this.fixFailed.set(false), 3000);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.jsonInput.set(result);
        this.validateJson();
      };
      reader.readAsText(file);
      input.value = '';
    }
  }

  downloadJson(): void {
    if (this.isValid() !== true) return;
    const data = this.jsonInput();
    const blob = new Blob([data], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  toggleSchema(): void {
    this.showSchema.set(!this.showSchema());
  }

  toggleExpand(key: string): void {
    const current = new Set(this.expandedKeys());
    if (current.has(key)) {
      current.delete(key);
    } else {
      current.add(key);
    }
    this.expandedKeys.set(current);
  }

  isExpanded(key: string): boolean {
    return this.expandedKeys().has(key);
  }

  copySchema(): void {
    const schema = this.jsonSchema();
    if (schema) {
      navigator.clipboard.writeText(JSON.stringify(schema, null, 2));
      this.schemaCopied.set(true);
      setTimeout(() => this.schemaCopied.set(false), 2000);
    }
  }

  copyJson(): void {
    const input = this.jsonInput();
    if (input) {
      navigator.clipboard.writeText(input);
      this.jsonCopied.set(true);
      setTimeout(() => this.jsonCopied.set(false), 2000);
    }
  }
}
