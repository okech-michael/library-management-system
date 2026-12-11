import { IsDateString, IsUUID } from "class-validator";

export class CreateBookingDto {
  @IsUUID()
  spaceId!: string;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;
}
