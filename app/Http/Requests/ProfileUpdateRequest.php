<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->user();

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($user->id),
            ],
        ];

        if (empty($user->username)) {
            // First time setting username
            $rules['username'] = [
                'required',
                'string',
                'max:50',
                'alpha_dash',
                Rule::unique(User::class),
            ];
        } else {
            // Username is permanently locked once set
            $rules['username'] = [
                'nullable',
                'string',
                function ($attribute, $value, $fail) use ($user) {
                    if (!empty($value) && $value !== $user->username) {
                        $fail('Your username cannot be changed once set because it is permanently linked to your physical NFC card.');
                    }
                },
            ];
        }

        return $rules;
    }
}
