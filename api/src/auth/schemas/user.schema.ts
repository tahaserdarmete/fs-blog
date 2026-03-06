import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';
import bcrypt from 'bcrypt';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret: Record<string, any>) => {
      delete ret?._id;
      delete ret?.password;
    },
  },
})
export class User extends Document {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;
}

// class üzerinden schema oluştur
const userSchema = SchemaFactory.createForClass(User);

// kullanıcıyı kaydetmeden önce şifresini hashle
userSchema.pre('save', async function () {
  try {
    if (!this.isModified('password')) return;

    // şifre değiştiyse hashle
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(this.password, salt);

    // user document'ına hashed password'ü ata
    this.password = hashedPassword;
  } catch (error) {
    console.error(error);
  }
});

// schema'yı export et
export { userSchema };
