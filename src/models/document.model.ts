import { Schema, model, Document as MongooseDocument } from 'mongoose';



export interface IDocument extends MongooseDocument {
  title: string;
  content: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocument>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    source: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    collection: 'documents',
  }
);


documentSchema.index({ createdAt: 1, _id: 1 });

export const DocumentModel = model<IDocument>('Document', documentSchema);
