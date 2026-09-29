<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MeetingBooking;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MeetingController extends Controller
{
    /**
     * Admin overview of all meetings across the platform.
     */
    public function index(Request $request): Response
    {
        $query = MeetingBooking::with(['user', 'meetingType'])
            ->latest('start_datetime');

        if ($request->filled('search')) {
            $search = '%' . $request->input('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('visitor_name', 'like', $search)
                  ->orWhere('visitor_email', 'like', $search)
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', $search)
                         ->orWhere('username', 'like', $search);
                  });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $meetings = $query->paginate(20)->withQueryString();

        $stats = [
            'total'     => MeetingBooking::count(),
            'upcoming'  => MeetingBooking::upcoming()->count(),
            'completed' => MeetingBooking::where('status', 'completed')->count(),
            'cancelled' => MeetingBooking::where('status', 'cancelled')->count(),
        ];

        return Inertia::render('Admin/Meetings', [
            'meetings' => $meetings,
            'stats'    => $stats,
            'filters'  => $request->only(['search', 'status']),
        ]);
    }
}
