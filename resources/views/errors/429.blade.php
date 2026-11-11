@extends('errors.layout')

@section('code', '429')
@section('tag', 'Rate Limit Exceeded')
@section('title', 'Request Frequency Throttled')
@section('message', 'Our security firewalls detected too many rapid actions from your IP. Please pause for a moment before retrying.')

