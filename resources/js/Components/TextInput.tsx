import {
    forwardRef,
    InputHTMLAttributes,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

export default forwardRef(function TextInput(
    {
        type = 'text',
        className = '',
        isFocused = false,
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & { isFocused?: boolean },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'w-full bg-[#FFFFFF] border border-[#DDD9D0] rounded-xl px-4 py-3 text-[#111111] placeholder-[#88847C] focus:outline-none focus:border-[#9C7A43] focus:ring-2 focus:ring-[#9C7A43]/15 dark:bg-[#111111] dark:border-[#2A2A2A] dark:text-[#FFFFFF] dark:placeholder-[#77746D] dark:focus:border-[#C9A66B] dark:focus:ring-2 dark:focus:ring-[#C9A66B]/15 transition-all ' +
                className
            }
            ref={localRef}
        />
    );
});
