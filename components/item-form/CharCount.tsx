export const CharCount = ({ length, max }: { length: number; max: number }) =>
  length < max * 0.9 ? null : (
    <p className="px-1.5 text-right text-[10px] text-muted-foreground">
      {length}/{max}
    </p>
  );
