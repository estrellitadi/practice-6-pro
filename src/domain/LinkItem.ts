export class LinkItem {
  private _id: string;
  private _originalUrl: string;
  private _shortCode: string;
  private _createdAt: number;
  private _clicks: number;

  constructor(
    id: string,
    originalUrl: string,
    shortCode: string,
    createdAt: number = Date.now(),
    clicks: number = 0
  ) {
    if (!id.trim()) throw new Error('ID не может быть пустым');
    if (!originalUrl.trim()) throw new Error('URL не может быть пустым');
    if (!shortCode.trim()) throw new Error('Код не может быть пустым');
    if (createdAt <= 0) throw new Error('Некорректная дата создания');
    if (clicks < 0) throw new Error('Счётчик кликов не может быть отрицательным');

    this._id = id;
    this._originalUrl = originalUrl;
    this._shortCode = shortCode;
    this._createdAt = createdAt;
    this._clicks = clicks;
  }

  get id(): string { return this._id; }
  get originalUrl(): string { return this._originalUrl; }
  get shortCode(): string { return this._shortCode; }
  get createdAt(): number { return this._createdAt; }
  get clicks(): number { return this._clicks; }

  incrementClicks(): void {
    this._clicks += 1;
  }

  toDTO(): LinkItemDTO {
    return {
      id: this._id,
      originalUrl: this._originalUrl,
      shortCode: this._shortCode,
      createdAt: this._createdAt,
      clicks: this._clicks,
    };
  }

  static fromDTO(dto: LinkItemDTO): LinkItem {
    return new LinkItem(
      dto.id,
      dto.originalUrl,
      dto.shortCode,
      dto.createdAt,
      dto.clicks
    );
  }
}

export interface LinkItemDTO {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: number;
  clicks: number;
}
