import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/lipila',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
        updateForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const lipila = {
    update: Object.assign(update, update),
}

export default lipila