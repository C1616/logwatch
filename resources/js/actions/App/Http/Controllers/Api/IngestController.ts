import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/ingest'
 */
const IngestControllerd4394532db87793d4ac26c8e581bd282 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: IngestControllerd4394532db87793d4ac26c8e581bd282.url(options),
    method: 'post',
})

IngestControllerd4394532db87793d4ac26c8e581bd282.definition = {
    methods: ["post"],
    url: '/api/ingest',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/ingest'
 */
IngestControllerd4394532db87793d4ac26c8e581bd282.url = (options?: RouteQueryOptions) => {
    return IngestControllerd4394532db87793d4ac26c8e581bd282.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/ingest'
 */
IngestControllerd4394532db87793d4ac26c8e581bd282.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: IngestControllerd4394532db87793d4ac26c8e581bd282.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/ingest'
 */
    const IngestControllerd4394532db87793d4ac26c8e581bd282Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: IngestControllerd4394532db87793d4ac26c8e581bd282.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/ingest'
 */
        IngestControllerd4394532db87793d4ac26c8e581bd282Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: IngestControllerd4394532db87793d4ac26c8e581bd282.url(options),
            method: 'post',
        })
    
    IngestControllerd4394532db87793d4ac26c8e581bd282.form = IngestControllerd4394532db87793d4ac26c8e581bd282Form
    /**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/records'
 */
const IngestController34f4ffcea78988c54bd6fa62655b67f9 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: IngestController34f4ffcea78988c54bd6fa62655b67f9.url(options),
    method: 'post',
})

IngestController34f4ffcea78988c54bd6fa62655b67f9.definition = {
    methods: ["post"],
    url: '/api/records',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/records'
 */
IngestController34f4ffcea78988c54bd6fa62655b67f9.url = (options?: RouteQueryOptions) => {
    return IngestController34f4ffcea78988c54bd6fa62655b67f9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/records'
 */
IngestController34f4ffcea78988c54bd6fa62655b67f9.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: IngestController34f4ffcea78988c54bd6fa62655b67f9.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/records'
 */
    const IngestController34f4ffcea78988c54bd6fa62655b67f9Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: IngestController34f4ffcea78988c54bd6fa62655b67f9.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\IngestController::__invoke
 * @see app/Http/Controllers/Api/IngestController.php:16
 * @route '/api/records'
 */
        IngestController34f4ffcea78988c54bd6fa62655b67f9Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: IngestController34f4ffcea78988c54bd6fa62655b67f9.url(options),
            method: 'post',
        })
    
    IngestController34f4ffcea78988c54bd6fa62655b67f9.form = IngestController34f4ffcea78988c54bd6fa62655b67f9Form

const IngestController = {
    '/api/ingest': IngestControllerd4394532db87793d4ac26c8e581bd282,
    '/api/records': IngestController34f4ffcea78988c54bd6fa62655b67f9,
}

export default IngestController